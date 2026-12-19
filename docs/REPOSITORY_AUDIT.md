[← Back to Documentation Index](README.md) · [Root Repository](../README.md)

# Repository Audit

Audit date: 2026-12-19. Base commit: `326a389` on `main`. Current release: `whodisgit-v1.3.0`.

This audit records the repository state at that commit and date. It covers repository settings, community files, automation, security controls, documentation and public metadata. It does not replace the [Engineering Audit](ENGINEERING_AUDIT.md), the [Design Audit](design/DESIGN_AUDIT.md) or a security review.

Companion policies: [Repository Governance](REPOSITORY_GOVERNANCE.md), [Repository Maintenance](REPOSITORY_MAINTENANCE.md), [Release Guidelines](RELEASE_GUIDELINES.md) and [Launch Strategy](LAUNCH_STRATEGY.md).

## Method

Evidence came from tracked files, Git history and the GitHub API through `gh api`. A live check confirmed the deployed site returned HTTP 200 on the audit date. Findings are listed with the evidence that supports them. Settings change outside the repository, so refresh this audit after changing repository settings or workflows.

## Baseline

| Item | State on 2026-12-19 |
| :--- | :--- |
| Visibility and license | Public repository, MIT license |
| Default branch | `main` |
| Created | 2026-08-08 |
| Latest release | `whodisgit-v1.3.0`, published 2026-12-19T00:00:34Z, manifest version `1.3.0` |
| Open release pull request | #57, `chore(main): release whodisgit 1.4.0`, head `357b7df`, merge state `UNSTABLE` |
| Live site | `https://atacanymc.com.tr/WhoDisGit/` returned HTTP 200, GitHub Pages workflow with custom domain and enforced HTTPS |
| Repository metadata | Description and homepage set, 20 topics configured, wiki and discussions enabled |
| Collaborators | `AtaCanYmc` with admin access, no other collaborators or teams |
| Discussions | 6 default categories, 5 maintainer-authored seed threads, 0 comments, 0 reactions |
| Community profile API | 85 percent, with `issue_template` and `pull_request_template` reported as `null` |
| CI on `main` | Latest CI, deploy, Release Please and CodeQL runs completed successfully |

## Working controls

| Area | Evidence |
| :--- | :--- |
| Documentation set | README, docs index, architecture, API, storage, testing, theming, deployment, engineering audit, design documents and wiki mirror exist and are linked. New governance documents are indexed from [docs/README.md](README.md) and the root README. |
| CI gates | `.github/workflows/ci.yml` runs type check, lint, tests with coverage, build, `npm audit --audit-level=high`, relative documentation link validation and Playwright browser tests. |
| Deployment | `.github/workflows/deploy.yml` separates build and deploy jobs, uses `contents: read`, `pages: write` and `id-token: write`, and deploys on push to `main`. |
| Release automation | Release Please opens release pull requests from Conventional Commits. `release-please.yml` updates the floating `v1` tag after a release. |
| Dependency and code scanning | Dependabot is configured weekly for npm and GitHub Actions. Dependabot security updates, CodeQL default setup and secret scanning with push protection are enabled. |
| Privacy design | No backend, no telemetry, read-only GitHub API requests, memory-only tokens, local data controls and consent for the third-party contribution chart. See [SECURITY.md](../SECURITY.md). |
| Community files | Contributing guide, security policy, code of conduct, issue forms, pull request template, CODEOWNERS and issue template contact links exist. |
| Discussions launch | Five approved seed discussions were published as `AtaCanYmc` with no artificial comments or reactions. |
| Tests and release history | CI passed for the merge commit of PR #58. Version `1.3.0` is released with changelog, tag and GitHub release. |

## Findings

Severity ranks governance, maintenance and launch risk in this audit. It is not a runtime severity rating.

| ID | Severity | Finding | Evidence | Recommended action |
| :--- | :--- | :--- | :--- | :--- |
| A1 | High | Main branch rules are not enforced. Direct pushes, force pushes and branch deletion are technically allowed. | The ruleset `main` (ID 22861846) has `enforcement: disabled`. It defines deletion, non-fast-forward and pull request rules with one required approval. The classic branch protection endpoint returns 404. | Decide whether to enforce the ruleset with a documented solo-maintainer bypass, or add a trusted reviewer and enforce the pull request rule without a bypass. Record the decision in the governance document. |
| A2 | Medium | The open release pull request has no completed CI verification. | PR #57 shows CodeQL and GitGuardian checks as successful, but the CI run `50416817093` has conclusion `action_required` and no jobs. The workflow falls back to `GITHUB_TOKEN` because no repository secrets are configured. | Investigate the stalled CI run. Confirm local `npm run ci` and browser tests on the release branch. Require completed CI before merging the release pull request, or configure a least-privilege Release Please token if needed. |
| A3 | Medium | GitHub Actions supply-chain settings are permissive. | Repository Actions permissions allow all actions and `sha_pinning_required` is `false`. Workflows reference actions by version tags such as `actions/checkout@v7` and `actions/setup-node@v7`. | Adopt commit SHA pinning with version comments for workflow actions, or document why tags are accepted. Keep Dependabot updates for GitHub Actions enabled. Restrict allowed actions if it does not block Pages or Release Please. |
| A4 | Medium | Public metadata and an old visual asset still use the replaced "Unfollowers" positioning. | `public/manifest.json` uses an em dash title, "GitHub Unfollowers & Profile Analytics" and an older description. `package.json` uses "GitHub unfollowers detector" in its description. `assets/banner.svg` still shows an "Unfollowers" card and says "stargazers". The current interface uses "You follow only" and the Spectral Atlas identity. | Update the manifest title and description, package description and any active launch asset before promotion. Retire or replace `assets/banner.svg` if it is not part of the current brand kit. Keep the release version field intact. |
| A5 | Medium | Contributor and support documentation has factual inconsistencies. | `CONTRIBUTING.md` says Node.js 24.15 or later, while `package.json` supports Node 22.22.2, Node 24.15 or later in the 24 line, and Node 26 or newer. It also forbids all third-party network calls, while `SECURITY.md` and README document the consent-gated contribution chart on `ghchart.rshah.org`. CI tests only Node 24, not the other declared Node lines. | Align `CONTRIBUTING.md` with `package.json`, README and the documented third-party chart boundary. Either add a Node 22 and 26 CI matrix or narrow the declared support range. Clarify that the supported versions table in `SECURITY.md` covers only the current release line. |
| A6 | Low | GitHub's community profile API reports 85 percent and does not detect the issue or pull request templates. | The community profile response lists code of conduct, contributing, license and readme, but returns `null` for `issue_template` and `pull_request_template`. The files exist under `.github/ISSUE_TEMPLATE/` and `.github/PULL_REQUEST_TEMPLATE/pull_request_template.md`. | Open the New issue and New pull request pages while signed in. If templates are not offered, move them to paths GitHub detects, such as `.github/pull_request_template.md`, and remove the old directory after verifying. |
| A7 | Low | The code of conduct does not give a concrete reporting channel. | `CODE_OF_CONDUCT.md` says to report to project maintainers but lists no contact method or private reporting form. | Add a reporting instruction that names the maintainer contact or links to a private form, then confirm the address or form is monitored. |
| A8 | Low | Branch and pull request cleanup is partly manual. | `delete_branch_on_merge` is `false` and auto-merge is `false`. Seven merged local branches and ten merged remote branches remain. Two remote Dependabot branches are unmerged and need review or closure, plus the active Release Please branch. | Review stale branches, delete merged ones, enable `delete_branch_on_merge` if it fits the workflow, and close superseded Dependabot branches with a reason. |
| A9 | Low | The approved Discussions category structure is not applied yet. | The repository still has the six default categories. Public GitHub APIs do not expose category management mutations. Discussions #60, #61 and #62 sit in interim categories. | Create `Spectral Atlas`, `Roadmap` and `Feedback`, update category descriptions, rename `Show and tell` to `Show and Tell`, remove the empty `Polls` category, move affected discussions and pin #59 and #63 in the web UI. No artificial activity is needed. |

## Documentation accuracy notes

- The [Engineering Audit](ENGINEERING_AUDIT.md) still records one open item about Turkish page metadata. `index.html` now has Turkish title and description, while social preview fields remain English by design. The manifest issue in A4 is separate.
- The wiki at `docs/wiki/` mirrors the separate GitHub Wiki repository. It describes release `1.3.0` and must be updated manually for future releases when current-release statements change. It is not deployed by this repository's workflows.
- This repository audit is a dated snapshot. Add a new audit entry or refresh this document after enabling branch rules, changing Actions settings, completing the Discussions setup or changing the support policy.

## Priority order

1. Resolve A2 before merging the open release pull request.
2. Resolve A4 and align contributor-facing claims in A5 before public promotion.
3. Decide and apply A1, A3, A6, A7 and A9 as repository settings or small documentation changes.
4. Clean branches under A8 during routine maintenance.

## Verification commands

Run these commands from the repository root to repeat the local parts of the audit:

```bash
git status --short
npm run ci
npx playwright install chromium
npm run test:e2e
```

Run these GitHub CLI checks to repeat the settings snapshot:

```bash
gh api repos/AtaCanYmc/WhoDisGit \
  --jq '{default_branch,delete_branch_on_merge,allow_auto_merge,has_discussions,has_wiki,security_and_analysis}'

gh api repos/AtaCanYmc/WhoDisGit/rulesets \
  --jq '.[] | {id,name,enforcement}'

gh api repos/AtaCanYmc/WhoDisGit/actions/permissions

gh api repos/AtaCanYmc/WhoDisGit/community/profile \
  --jq '{health_percentage,files}'

gh pr list --repo AtaCanYmc/WhoDisGit --state open \
  --json number,title,mergeStateStatus,headRefName
```
