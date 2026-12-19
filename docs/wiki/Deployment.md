# Deployment

WhoDisGit is a static build hosted on GitHub Pages. Every push to `main` or `master` runs the deployment workflow, and a manual fallback through `gh-pages` exists. Canonical repository document: [docs/DEPLOYMENT.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/DEPLOYMENT.md).

## Live site

- URL: `https://atacanymc.com.tr/WhoDisGit/`
- Verified on 2026-12-19: HTTP 200, `<meta name="version" content="1.3.0">`, built asset hashes matching a local production build of commit `c0119ea`, Turkish as the default language, CSP meta tag present.
- The demo route `#demo/network` opened the fictional demo profile with the demo notice, zero external requests and no page or console errors.
- The contribution chart was not loaded during the check.

## Build output

`npm run build` runs `tsc` then `vite build` and writes `dist/`.

Two settings in `vite.config.ts` exist specifically for GitHub Pages hosting:

- `base: './'` makes asset URLs relative so the site works under the `/WhoDisGit/` sub-path.
- A build-only plugin injects the Content Security Policy meta tag into `index.html`. The dev server does not include the policy. See [Security](Security.md).

Hashed JavaScript, CSS and font files are emitted under `dist/assets/`. The result view is a separate lazy chunk. `public/` files such as `theme-init.js`, `manifest.json`, icons and the social image are copied to the build root.

## GitHub Actions deployment

Workflow: `.github/workflows/deploy.yml`.

| Item | Value |
| :--- | :--- |
| Triggers | `push` to `main` or `master`, plus `workflow_dispatch` |
| Permissions | `contents: read`, `pages: write`, `id-token: write` |
| Concurrency | Group `pages`, `cancel-in-progress: true` |
| Build runner | `ubuntu-latest`, Node 24 with npm cache |
| Build steps | checkout, `npm ci`, `npm run build`, `configure-pages`, upload `./dist` as Pages artifact |
| Deploy job | Depends on build, environment `github-pages`, `deploy-pages` |

The workflow separates build and deploy so the artifact is fully indexed before the deploy job runs. Repository settings must set Pages source to GitHub Actions.

The deploy workflow builds and publishes on each push. It does not run the test suite first; CI runs separately as its own workflow on the same push or pull request. A broken test would therefore not stop deployment by itself unless branch protection blocks the push.

## CI workflow

`.github/workflows/ci.yml` runs on push to `main` or `master`, pull requests and manual dispatch, with `contents: read`:

- `lint-and-build` job: `npm ci`, `npm run type-check`, `npm run lint`, `npm run test:coverage`, `npm run build`, `npm audit --audit-level=high`, and a Python check for broken relative links in Markdown files.
- `lighthouse` and `visual` jobs: limits for the build, and screenshots compared with the target branch on pull requests.
- `e2e` job: installs Chromium, WebKit or Firefox and runs `npm run test:e2e` against a fresh production preview on port 4179.

See [Testing](Testing.md) and [Development Workflow](Development-Workflow.md).

## Manual deployment fallback

If Actions deployment is unavailable, a maintainer can build and publish from a workstation through the `gh-pages` package:

```bash
npm run deploy
# or
make deploy
```

`predeploy` runs `npm run build`, then `gh-pages -d dist` pushes the build to the `gh-pages` branch. This path is separate from Actions and is not the normal release process. Check which Pages source is configured before using it, because switching between branch deployment and Actions deployment can leave the site serving stale output.

## Release workflow

Deployment and versioning are separate. `.github/workflows/release-please.yml` runs Release Please on pushes to `main`, opens or updates a release pull request, and when that pull request is merged creates the tag, GitHub release and floating major tag. See [Release Process](Release-Process.md).

## Related pages

[Release Process](Release-Process.md) | [Security](Security.md) | [Local Development](Local-Development.md) | [Architecture](Architecture.md) | [Project Structure](Project-Structure.md)
