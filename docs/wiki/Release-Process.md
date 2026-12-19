# Release Process

Versions, changelog entries and tags are produced by Release Please from Conventional Commits on `main`. Maintainers do not bump version numbers by hand. Canonical changelog: [CHANGELOG.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/CHANGELOG.md). Releases: [github.com/AtaCanYmc/WhoDisGit/releases](https://github.com/AtaCanYmc/WhoDisGit/releases).

## Current release

| Item | Value |
| :--- | :--- |
| Version | 1.3.0 |
| Tag | `whodisgit-v1.3.0`, pointing to release merge `a85e137` |
| Tag published | 2026-12-19T00:00:34Z |
| Changelog entry date | 2026-12-18 |
| Verified repository state | `main` at the repository excellence changes after 1.3.0 |
| Manifest version | `.release-please-manifest.json` is `1.3.0` |
| Previous tag | `whodisgit-v1.2.0` |

Between the 1.3.0 tag commit `a85e137` and the repository excellence changes, the differences are documentation, repository metadata, workflows and SVG diagram files. No application source file changed, so the wiki describes version 1.3.0 behavior.

## How a release happens

1. A change lands on `main` as a Conventional Commit. Release Please parses the type and scope to decide the version bump.
2. The Release Please workflow runs on push to `main` with `contents: write`, `issues: write` and `pull-requests: write`. It uses `RELEASE_PLEASE_TOKEN` when that secret is configured, otherwise the repository `GITHUB_TOKEN`. Configure a fine-grained personal access token limited to the repository with `Contents`, `Issues` and `Pull requests` read and write plus automatic `Metadata` read as `RELEASE_PLEASE_TOKEN`. Pull requests created with `GITHUB_TOKEN` produce `pull_request` workflow runs in the `action_required` state with no jobs, so their CI never runs.
3. Release Please opens or updates a release pull request that updates `CHANGELOG.md` and the files listed in `release-please-config.json`. With `always-update: true`, a push to `main` refreshes the existing release pull request from current `main` even when the release notes are unchanged, so it does not stay stale or conflict after metadata changes.
4. When a maintainer merges that release pull request, Release Please creates the version tag and the GitHub release. The changelog is the release notes source.
5. In the same workflow run, if a release was created, the workflow checks out the repository and force-updates the floating major tag `v1` to point at the new release tag.

The configuration in `release-please-config.json` uses release type `node`, package name `whodisgit`, `include-v-in-tag: true`, `bump-minor-pre-major: true`, `bump-patch-pre-major: true` and `always-update: true`.

## Files updated by Release Please

Release Please updates the versions in:

- `package.json` and `package-lock.json`
- `CHANGELOG.md`
- `public/manifest.json` (`$.version`)
- `src/version.ts`
- `index.html`
- `README.md`
- `SECURITY.md`

Some of these use markers such as `x-release-please-version` in a comment; generic updaters replace the lines containing those markers. Do not remove the markers or hand-edit version strings, because the next release pull request will overwrite or conflict with manual changes.

## Deploy and release are separate

A push to `main` deploys the current source to GitHub Pages immediately through `.github/workflows/deploy.yml`, independent of Release Please. Merging a release pull request also pushes to `main`, so it deploys the same code that is tagged. The release tag itself does not trigger a deployment.

## Commit types that affect releases

Only certain Conventional Commit types appear as changelog sections or affect versioning. `feat` produces a feature entry and minor bump (patch before 1.0), `fix` produces a bug fix entry and patch bump, and breaking changes use the standard `!` or `BREAKING CHANGE` footer syntax. Other types such as `docs`, `style`, `refactor`, `perf`, `test` and `chore` may still be listed or hidden according to Release Please defaults. See [Contributing](Contributing.md) for allowed types and branch naming.

## Release checklist for maintainers

1. Confirm CI passes on `main`: type-check, lint, coverage tests, build, audit, documentation links and Playwright.
2. Confirm the live site serves the current version after deployment.
3. Review the Release Please pull request and its changelog entry.
4. Merge the release pull request when the milestone is ready.
5. Confirm the tag, GitHub release and floating `v1` tag were created.
6. Do not create tags or edit version files manually.

## Notes and limitations

- The GitHub release body and `CHANGELOG.md` are generated from commit messages, so vague commit messages produce a vague changelog.
- Release Please needs a token with permission to create pull requests and tags. If `GITHUB_TOKEN` is used, pull requests created by Actions do not trigger other workflows; their `pull_request` runs finish as `action_required` with no jobs. Use a fine-grained `RELEASE_PLEASE_TOKEN` secret for automated release PR checks.
- The floating major tag update uses `git push --force` on the tag `v1`, which is expected for a moving major alias. It is not a force push to a branch.
- The wiki is a separate repository and is not versioned or deployed by Release Please.

## Related pages

[Changelog](Changelog.md) | [Deployment](Deployment.md) | [Contributing](Contributing.md) | [Development Workflow](Development-Workflow.md) | [Roadmap](Roadmap.md)
