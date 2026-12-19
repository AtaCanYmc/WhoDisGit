[← Back to Documentation Index](README.md) · [Root Repository](../README.md)

# Repository Audit

Audit date: 2026-12-19. Revalidated base commit: `efba0eb` on `main`. Current release: `whodisgit-v1.3.0`.

This audit records the repository state at that commit and date. It covers repository settings, community files, automation, security controls, documentation and public metadata. It does not replace the [Engineering Audit](ENGINEERING_AUDIT.md), the [Design Audit](design/DESIGN_AUDIT.md) or a security review.

Companion policies: [Repository Governance](REPOSITORY_GOVERNANCE.md), [Repository Maintenance](REPOSITORY_MAINTENANCE.md), [Release Guidelines](RELEASE_GUIDELINES.md) and [Launch Strategy](LAUNCH_STRATEGY.md).

## Method

Evidence came from tracked files, Git history, local test runs and the GitHub API through `gh api`. A live check confirmed the deployed site returned HTTP 200. Findings are listed with the evidence that supports them. Repository settings change outside Git, so refresh this audit after changing settings, workflows or support policy.

## Baseline

| Item | State on 2026-12-19 |
| :--- | :--- |
| Visibility and license | Public repository, MIT license |
| Default branch | `main` at `efba0eb` |
| Created | 2026-08-08 |
| Latest release | `whodisgit-v1.3.0`, published 2026-12-19T00:00:34Z, manifest version `1.3.0` |
| Open release pull request | #57, `chore(main): release whodisgit 1.4.0`, head `357b7df`, merge state `UNSTABLE` |
| Live site | `https://atacanymc.com.tr/WhoDisGit/` returned HTTP 200, GitHub Pages with custom domain and enforced HTTPS |
| Repository metadata | Description and homepage set, 20 topics configured, wiki and discussions enabled |
| Collaborators | `AtaCanYmc` with admin access, no other collaborators or teams |
| Discussions | 6 default categories, 5 maintainer-authored seed threads, 0 comments, 0 reactions |
| Community profile API | 85 percent, with `issue_template` and `pull_request_template` reported as `null` |
| Security settings | Secret scanning, push protection, Dependabot security updates and CodeQL default setup enabled. Private vulnerability reporting enabled. Non-provider secret patterns and validity checks disabled. |
| CI on `main` | Latest CI, deploy, Release Please and CodeQL runs completed successfully |
| Working branch | `chore/repository-excellence` based on `efba0eb`, with the resolutions below pending review and merge |

## Working controls

| Area | Evidence |
| :--- | :--- |
| Documentation set | README, docs index, architecture, API, storage, testing, theming, deployment, engineering audit, design documents, repository policies and wiki mirror exist and are linked. |
| CI gates | `.github/workflows/ci.yml` runs type check, lint, tests with coverage and build on Node 22, 24 and 26, then `npm audit --audit-level=high` and relative documentation link validation on Node 24, plus Playwright browser tests on Node 24. |
| Deployment | `.github/workflows/deploy.yml` separates build and deploy jobs, uses `contents: read`, `pages: write` and `id-token: write`, and deploys on push to `main`. |
| Release automation | Release Please opens release pull requests from Conventional Commits. `release-please.yml` updates the floating `v1` tag after a release. The workflow accepts a fine-grained `RELEASE_PLEASE_TOKEN` secret so release pull request CI can run. |
| Actions supply chain | All workflow actions are pinned to full commit SHAs with readable version comments. Workflow permissions are limited to `contents: read` for CI, Pages permissions for deployment and `contents`, `issues` and `pull-requests` write for Release Please. |
| Dependency and code scanning | Dependabot is configured weekly for npm and GitHub Actions. Dependabot security updates, CodeQL default setup and secret scanning with push protection are enabled. |
| Privacy design | No backend, no telemetry, read-only GitHub API requests, memory-only tokens, local data controls and consent for the third-party contribution chart. See [SECURITY.md](../SECURITY.md). |
| Community files | Contributing guide, support guide, security policy, code of conduct with a reporting contact, issue forms, default pull request template, CODEOWNERS and issue template contact links exist. |
| Discussions launch | Five approved seed discussions were published as `AtaCanYmc` with no artificial comments or reactions. |
| Tests and release history | CI passed for the merge commit of PR #64. Version `1.3.0` is released with changelog, tag and GitHub release. |

## Findings summary

Severity ranks governance, maintenance and launch risk in this audit. It is not a runtime severity rating.

| ID | Severity | Finding | Status on 2026-12-19 |
| :--- | :--- | :--- | :--- |
| A1 | High | Main branch rules are not enforced. | Prepared, awaiting owner approval |
| A2 | Medium | The open release pull request has no completed remote CI verification. | Root cause found, local checks passed, fix prepared |
| A3 | Medium | GitHub Actions supply-chain settings are permissive. | Resolved in `chore/repository-excellence` |
| A4 | Medium | Public metadata and an old visual asset use the replaced "Unfollowers" positioning. | Resolved in `chore/repository-excellence` |
| A5 | Medium | Contributor and support documentation has factual inconsistencies. | Resolved in `chore/repository-excellence` |
| A6 | Low | GitHub's community profile reports 85 percent and does not detect the pull request template. | Resolved in `chore/repository-excellence`, verify after merge |
| A7 | Low | The code of conduct does not give a concrete reporting channel. | Resolved in `chore/repository-excellence` |
| A8 | Low | Branch and pull request cleanup is partly manual. | Prepared, awaiting owner approval |
| A9 | Low | The approved Discussions category structure is not applied yet. | Prepared, web UI action required |

## Finding details

### A1. Main branch rules are not enforced

- **Current status:** Open. The ruleset exists but is disabled.
- **Evidence:** Ruleset `main` (ID `22861846`) has `enforcement: disabled`, a `RepositoryRole` bypass actor with `bypass_mode: always`, and rules for deletion, non-fast-forward and pull requests with one required approval. The classic branch protection endpoint returns 404.
- **Resolution prepared:** Enable the existing ruleset with the configuration in [Prepared main ruleset](#prepared-main-ruleset). It blocks deletion and force pushes, requires pull requests, requires the CI checks, requires conversation resolution and requires zero independent approvals. It has no standing bypass actor.
- **Remaining risk:** Until the ruleset is active, direct pushes, force pushes and branch deletion remain technically possible. Because the owner is the only admin, the owner can still disable or edit the ruleset. That break-glass path is deliberate but must be limited to emergencies and recorded.
- **Owner action:** Review and apply the prepared ruleset after this branch is merged. Approve the change explicitly before it is applied.

### A2. Open release pull request has no completed remote CI verification

- **Current status:** Root cause identified. Local verification passed. Remote CI still needs a token fix and a new run.
- **Evidence:** PR #57 head `357b7df` has CodeQL and GitGuardian checks, but CI run `50416817093` completed with conclusion `action_required` and no jobs. The release pull request was created by `github-actions[bot]` using `GITHUB_TOKEN` because no repository secrets are configured. GitHub starts `pull_request` workflow runs created from a `GITHUB_TOKEN` pull request in an approval-required state, so no jobs are queued.
- **Resolution prepared:** The workflow already reads `secrets.RELEASE_PLEASE_TOKEN` and falls back to `GITHUB_TOKEN`. Create a fine-grained personal access token for `AtaCanYmc/WhoDisGit` with `Contents: Read and write`, `Issues: Read and write`, `Pull requests: Read and write` and the automatic `Metadata: Read`, then store it as the repository secret `RELEASE_PLEASE_TOKEN`. This is the least-privilege way to let release pull requests trigger CI. The workflow permissions now include `issues: write`, matching the Release Please documented requirement for labels.
- **Local verification:** On PR #57 head `357b7df` with Node 26.15.0, `npm ci`, `npm run ci`, `npm audit --audit-level=high`, the relative Markdown link check and `npm run test:e2e` passed. Playwright reported 71 passed and 1 skipped. The audit found 0 vulnerabilities and the link check found 0 broken links.
- **Remaining risk:** Until the secret exists, every new release pull request has the same `action_required` CI state. The current workflow fallback remains necessary for repositories without the secret.
- **Owner action:** Create the fine-grained token and set the `RELEASE_PLEASE_TOKEN` secret. Then trigger CI for PR #57 by closing and reopening the pull request or updating its branch, confirm all required checks pass, and merge only after remote CI is green.

### A3. GitHub Actions supply-chain settings are permissive

- **Current status:** Resolved in `chore/repository-excellence`.
- **Evidence:** Workflows used version tags such as `actions/checkout@v7` and `actions/setup-node@v7`. Repository Actions permissions allow all actions and `sha_pinning_required` is `false`.
- **Resolution:** All third-party actions in `ci.yml`, `deploy.yml` and `release-please.yml` are pinned to full commit SHAs with version comments:
  - `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1` (v7)
  - `actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` (v7)
  - `actions/configure-pages@45bfe0192ca1faeb007ade9deae92b16b8254a0d` (v6)
  - `actions/upload-pages-artifact@184611a949513b20f61dfa428290541c8711cfdf` (v5)
  - `actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346` (v5)
  - `googleapis/release-please-action@27f1e904f8f8f51ba798e71484ab92895a74d0dc` (v5)
- **Verification:** `actionlint` passes on all workflow files. The existing `.github/dependabot.yml` keeps weekly GitHub Actions updates enabled, so Dependabot can update the pinned SHAs.
- **Remaining risk:** `sha_pinning_required` is still `false` at repository level, so future unpinned workflows would be accepted. Repository Actions permissions still allow all actions. Dependency review and cross-browser Playwright projects were evaluated and are not added now because `npm audit` plus Dependabot plus CodeQL cover the current dependency checks and adding Firefox or WebKit would extend the product testing scope and CI time. Cross-browser coverage remains an open product test gap.
- **Owner action:** Optionally enable the repository setting that requires full-length commit SHA pinning for actions. Confirm the CI matrix, browser tests and deployment pass after merge.

### A4. Public metadata and legacy banner use replaced positioning

- **Current status:** Resolved in `chore/repository-excellence`.
- **Evidence before the change:** `public/manifest.json` used an em dash title, "GitHub Unfollowers & Profile Analytics" and an older description. `package.json` used "GitHub unfollowers detector". `assets/banner.svg` showed an "Unfollowers" card, "stargazers" and old technology versions. The current interface uses "You follow only" and the Spectral Atlas identity.
- **Resolution:** `package.json` now describes a privacy-first GitHub relationship and repository explorer that runs in the browser. `public/manifest.json` now uses `WhoDisGit: GitHub Relationship and Repository Explorer` and an accurate description. The version field was not touched. The unused legacy `assets/banner.svg` was removed. `index.html` Open Graph metadata, `public/social.png` and README screenshots already use the current identity. The wiki was updated to remove references to the retired banner.
- **Remaining risk:** The GitHub repository social preview is uploaded in repository settings and is not stored in the repository. Its current state cannot be verified through the repository API.
- **Owner action:** Confirm the GitHub social preview uses `public/social.png` under Settings > General > Social preview. Verify the deployed page description after the next deployment.

### A5. Contributor and support documentation inconsistencies

- **Current status:** Resolved in `chore/repository-excellence`.
- **Evidence before the change:** `CONTRIBUTING.md` said Node.js 24.15 or later while `package.json` supports `^22.22.2 || ^24.15.0 || >=26.0.0`. It also forbade all third-party network calls while the contribution chart on `ghchart.rshah.org` is documented elsewhere as consent-gated. CI tested only Node 24. `SECURITY.md` did not explicitly say its table covers only the current release line.
- **Resolution:** `ci.yml` now runs the build and test job on Node 22, 24 and 26, with browser tests on Node 24. `CONTRIBUTING.md`, `README.md`, `SECURITY.md` and the wiki pages were aligned. The third-party boundary now says that `https://api.github.com` is the only API host and `ghchart.rshah.org` is the single third-party image behind explicit consent.
- **Verification:** Node 22.24.0 passed the test suite, ESLint and the Vite production build locally. Node 26.15.0 passed `npm run ci`, the link check and Playwright. Node 24 passed the prior CI workflow on `main`.
- **Remaining risk:** The new Node 22 and 26 CI matrix jobs have not run on GitHub Actions yet. They will run after this branch is pushed.
- **Owner action:** Confirm all three matrix jobs pass in CI after merge.

### A6. Community profile health and template detection

- **Current status:** Resolved in `chore/repository-excellence`. Verify after merge.
- **Evidence:** The community profile API returned 85 percent and `null` for both template fields. `.github/ISSUE_TEMPLATE/bug_report.yml` and `feature_request.yml` are valid issue forms with `name` and `description` keys. `.github/PULL_REQUEST_TEMPLATE/pull_request_template.md` was in the multiple-template directory, not in a path GitHub uses for the default pull request template. GitHub's community profile documentation treats valid issue forms in `.github/ISSUE_TEMPLATE/` as issue templates and says a default pull request template belongs in the root, `docs/` or `.github` directory.
- **Resolution:** The pull request template was moved to `.github/PULL_REQUEST_TEMPLATE.md`. The issue forms were left unchanged because they are valid and already count toward the profile. `SUPPORT.md` was added with support routing. Private vulnerability reporting is confirmed enabled.
- **Remaining risk:** The community profile API reports the legacy `issue_template` field as `null` for issue forms even when the forms are valid. The health percentage updates only after the default branch contains the new pull request template path.
- **Owner action:** After merge, check `gh api repos/AtaCanYmc/WhoDisGit/community/profile` and confirm the health percentage reaches 100 percent. Open the New issue and New pull request pages to confirm both templates appear.

### A7. Code of conduct lacks a reporting channel

- **Current status:** Resolved in `chore/repository-excellence`.
- **Evidence before the change:** `CODE_OF_CONDUCT.md` told reporters to contact the maintainers but listed no address or private form.
- **Resolution:** The enforcement section now names `atacanymc@gmail.com` as the private reporting contact. The same contact is listed in `SUPPORT.md` and `CONTRIBUTING.md`. No new contact information was invented; the address is the existing contact in `SECURITY.md`.
- **Remaining risk:** The address must be monitored. A public repository cannot verify mailbox ownership or response practice.
- **Owner action:** Confirm `atacanymc@gmail.com` is monitored for conduct reports.

### A8. Branch and pull request cleanup is partly manual

- **Current status:** Prepared, awaiting owner approval. No branches were deleted and no settings were changed.
- **Evidence:** `delete_branch_on_merge` is `false`, `allow_auto_merge` is `false`, and all three merge methods are enabled. Eight local branches are merged into `origin/main` besides `main` and the current working branch. Eleven remote branches are merged into `origin/main` besides `main`. Two remote Dependabot branches are unmerged and their pull requests (#25 and #50) are closed. The release-please branch is active for PR #57 and must be kept.
- **Safe deletion candidates after approval:**
  - Merged remote: `alert-autofix-1`, `dependabot/github_actions/actions/upload-pages-artifact-5`, `dependabot/npm_and_yarn/lucide-react-1.74.0`, `dependabot/npm_and_yarn/tailwindcss-4.3.4`, `dependabot/npm_and_yarn/typescript-7.0.2`, `docs/repository-governance`, `docs/wiki-docs`, `feature/constellation`, `feature/production-foundation`, `feature/workspace`, `fix/user-not-found-error`.
  - Closed and superseded Dependabot remote branches: `dependabot/npm_and_yarn/multi-b1658bdecd`, `dependabot/npm_and_yarn/vite-8.4.4`.
  - Merged local branches: `docs/repository-governance`, `docs/wiki-docs`, `feature/constellation`, `feature/landing-page`, `feature/production-foundation`, `feature/spectral-atlas-foundation`, `feature/workspace`, `fix/user-not-found-error`.
  - Keep: `main`, `release-please--branches--main--components--whodisgit`, and the active working branch.
- **Resolution prepared:** Enable `delete_branch_on_merge` for future merges and delete the confirmed stale branches after approval. Exact commands are in [Manual settings checklist](#manual-settings-checklist).
- **Remaining risk:** Branch deletion is irreversible on the remote unless a reflog or commit SHA is known. Confirm each branch is merged or superseded immediately before deletion.
- **Owner action:** Approve the branch list and the `delete_branch_on_merge` setting change.

### A9. Approved Discussions categories are not applied

- **Current status:** Prepared. Public GitHub APIs do not expose Discussions category management or discussion pinning, so this needs the web UI.
- **Evidence:** The repository has the six default categories: Announcements, General, Ideas, Polls, Q&A and Show and tell. Discussions #60, #61 and #62 sit in interim categories. Polls has no discussions. Labels exist for bugs, documentation, enhancements, questions, dependencies and release automation. There are no milestones. The classic projects endpoint returns 404. Projects v2 could not be verified because the current `gh` token lacks the `read:project` scope.
- **Resolution prepared:** Create `Spectral Atlas`, `Roadmap` and `Feedback`, update descriptions, rename `Show and tell` to `Show and Tell`, remove the empty `Polls` category, move #60 to `Spectral Atlas`, #61 to `Roadmap` and #62 to `Feedback`, and pin #59 and optionally #63. The public roadmap is already represented by [ROADMAP.md](../ROADMAP.md), [DESIGN_ROADMAP.md](../DESIGN_ROADMAP.md) and discussion #61. The roadmap documents were synchronized with the current release and milestone status.
- **Remaining risk:** Discussions remain less discoverable until the categories and pins are applied. No artificial discussion activity was created and none is required.
- **Owner action:** Apply the category changes in the GitHub web UI using the steps in [Manual settings checklist](#manual-settings-checklist). Review Projects v2 while signed in with project scope.

## Prepared main ruleset

Apply this only after this branch is merged and the new CI job names exist on `main`.

```json
{
  "name": "main",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": {
    "ref_name": {
      "include": ["~DEFAULT_BRANCH"],
      "exclude": []
    }
  },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    {
      "type": "pull_request",
      "parameters": {
        "allowed_merge_methods": ["merge", "squash", "rebase"],
        "dismiss_stale_reviews_on_push": false,
        "require_code_owner_review": false,
        "require_extra_approval_for_unattributed_changes": false,
        "require_last_push_approval": false,
        "required_approving_review_count": 0,
        "required_review_thread_resolution": true,
        "required_reviewers": []
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "do_not_enforce_on_create": false,
        "strict_required_status_checks_policy": true,
        "required_status_checks": [
          { "context": "TypeCheck & Build (Node 22)" },
          { "context": "TypeCheck & Build (Node 24)" },
          { "context": "TypeCheck & Build (Node 26)" },
          { "context": "Browser Tests" }
        ]
      }
    }
  ]
}
```

Command after approval:

```bash
gh api --method PUT repos/AtaCanYmc/WhoDisGit/rulesets/22861846 --input - <<'JSON'
{
  "name": "main",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    {
      "type": "pull_request",
      "parameters": {
        "allowed_merge_methods": ["merge", "squash", "rebase"],
        "dismiss_stale_reviews_on_push": false,
        "require_code_owner_review": false,
        "require_extra_approval_for_unattributed_changes": false,
        "require_last_push_approval": false,
        "required_approving_review_count": 0,
        "required_review_thread_resolution": true,
        "required_reviewers": []
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "do_not_enforce_on_create": false,
        "strict_required_status_checks_policy": true,
        "required_status_checks": [
          { "context": "TypeCheck & Build (Node 22)" },
          { "context": "TypeCheck & Build (Node 24)" },
          { "context": "TypeCheck & Build (Node 26)" },
          { "context": "Browser Tests" }
        ]
      }
    }
  ]
}
JSON
```

`required_approving_review_count` is 0 because there is no independent reviewer. The owner can still open and merge their own pull request after checks and conversations are resolved. Strict status checks require the pull request branch to be current with `main`; release pull requests may need their branch updated before merge.

Because `bypass_actors` is empty, there is no standing bypass. If an emergency direct change is required, the owner must disable the ruleset in repository settings, make the change, re-enable the ruleset immediately and record the reason in the next maintenance review. The security implication is that disabling the ruleset removes all branch protections until it is restored. Protect the owner account with strong authentication and review repository audit log events for ruleset changes.

## Manual settings checklist

None of these actions were applied without approval. Run them only after explicit approval.

### 1. Release Please token

1. Create a fine-grained personal access token limited to `AtaCanYmc/WhoDisGit` with `Contents: Read and write`, `Issues: Read and write`, `Pull requests: Read and write` and automatic `Metadata: Read`.
2. Store it as `RELEASE_PLEASE_TOKEN`:
   ```bash
   gh secret set RELEASE_PLEASE_TOKEN --repo AtaCanYmc/WhoDisGit
   ```
3. Trigger CI on PR #57 by closing and reopening it, or with:
   ```bash
   gh pr close 57 --repo AtaCanYmc/WhoDisGit --comment "Reopening to run CI with the release token"
   gh pr reopen 57 --repo AtaCanYmc/WhoDisGit
   ```
4. Confirm the new CI run completes with all checks passing before merging.

### 2. Main ruleset

1. Merge the `chore/repository-excellence` pull request first so the new CI check names exist on `main`.
2. Review the JSON in [Prepared main ruleset](#prepared-main-ruleset).
3. Apply it with the `gh api` command above. Verify with:
   ```bash
   gh api repos/AtaCanYmc/WhoDisGit/rulesets/22861846 \
     --jq '{enforcement,bypass_actors,rules}'
   ```

### 3. Repository settings

```bash
gh api --method PATCH repos/AtaCanYmc/WhoDisGit \
  -f delete_branch_on_merge=true
```

For the Actions pinning setting, open Settings > Actions > General and enable "Require actions to be pinned to a full-length commit SHA", or confirm the repository setting directly. Review the GitHub social preview under Settings > General > Social preview and upload `public/social.png` if it is missing or outdated.

### 4. Stale branches

After approving the list in A8, delete one branch at a time and confirm the branch is merged or closed first:

```bash
gh api --method DELETE repos/AtaCanYmc/WhoDisGit/git/refs/heads/BRANCH_NAME
```

Delete local branches only after confirming they are merged:

```bash
git branch -d BRANCH_NAME
```

Do not delete `release-please--branches--main--components--whodisgit` while PR #57 or a later release pull request is open.

### 5. Discussions categories

1. Open Repository Settings > Discussions categories or the Discussions category management UI.
2. Create `Spectral Atlas` with a description about the design system, conjunction figure, brand, motion and accessibility.
3. Create `Roadmap` with a description about milestones tracked in `ROADMAP.md` and `DESIGN_ROADMAP.md`.
4. Create `Feedback` with a description about usability, documentation and bug-adjacent feedback.
5. Rename `Show and tell` to `Show and Tell` and update its description.
6. Remove `Polls`, which has no discussions.
7. Update category descriptions for the remaining categories to match [Repository Governance](REPOSITORY_GOVERNANCE.md).
8. Move discussion #60 to `Spectral Atlas`, #61 to `Roadmap` and #62 to `Feedback`.
9. Pin #59 and optionally #63, then confirm #59 is the welcome entry point.

### 6. Wiki publication

`docs/wiki/` is the repository mirror. The live GitHub Wiki is a separate repository and is not updated by workflows. After approval, publish the updated mirror pages to the wiki and confirm the Home, Development, Security and Release pages match this branch.

## Documentation accuracy notes

- The [Engineering Audit](ENGINEERING_AUDIT.md) still records one open item about Turkish page metadata. `index.html` now has Turkish title and description, while social preview fields remain English by design.
- The wiki at `docs/wiki/` mirrors the separate GitHub Wiki repository. It describes release `1.3.0` and must be updated manually for future releases when current-release statements change. It is not deployed by this repository's workflows.
- This repository audit is a dated snapshot. Add a new audit entry or refresh this document after enabling branch rules, changing Actions settings, completing the Discussions setup or changing the support policy.

## Priority order

1. Resolve A2 and verify remote CI before merging the open release pull request.
2. Merge the metadata, documentation and workflow fixes, then confirm the Node matrix and browser tests pass in CI.
3. Approve and apply A1, A8 and A9 settings and the optional Actions pinning setting.
4. Confirm the community profile, support contact and live wiki after the changes are published.

## Verification commands

Run these commands from the repository root to repeat the local parts of the audit:

```bash
git status --short
npm run ci
npx playwright install chromium
npm run test:e2e
actionlint -no-color
```

Run these GitHub CLI checks to repeat the settings snapshot:

```bash
gh api repos/AtaCanYmc/WhoDisGit \
  --jq '{default_branch,delete_branch_on_merge,allow_auto_merge,has_discussions,has_wiki,security_and_analysis}'

gh api repos/AtaCanYmc/WhoDisGit/rulesets \
  --jq '.[] | {id,name,enforcement}'

gh api repos/AtaCanYmc/WhoDisGit/rulesets/22861846 \
  --jq '{enforcement,bypass_actors,rules}'

gh api repos/AtaCanYmc/WhoDisGit/actions/permissions

gh api repos/AtaCanYmc/WhoDisGit/private-vulnerability-reporting

gh api repos/AtaCanYmc/WhoDisGit/community/profile \
  --jq '{health_percentage,files}'

gh pr list --repo AtaCanYmc/WhoDisGit --state open \
  --json number,title,mergeStateStatus,headRefName

gh run list --repo AtaCanYmc/WhoDisGit --branch main --limit 10 \
  --json name,status,conclusion,createdAt
```
