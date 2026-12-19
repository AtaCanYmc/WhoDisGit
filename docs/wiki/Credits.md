# Credits

WhoDisGit is designed, built and maintained by AtaCanYmc. Contributions and issue reports from the community are welcome; see [Contributing](Contributing.md).

## Project and hosting

- **Author and maintainer:** AtaCanYmc
- **Source repository:** [AtaCanYmc/WhoDisGit](https://github.com/AtaCanYmc/WhoDisGit)
- **Live site hosting:** GitHub Pages through GitHub Actions
- **Code hosting, issue tracking and discussions:** GitHub

## Open-source software

WhoDisGit is built with open-source tools and libraries. Exact versions are declared in `package.json`.

| Area | Projects |
| :--- | :--- |
| Runtime | React, React DOM, lucide-react |
| Language and build | TypeScript, Vite, Tailwind CSS |
| Testing | Vitest, Testing Library, MSW, jsdom, Playwright, axe-core for Playwright |
| Quality | ESLint, typescript-eslint, eslint-plugin-react-hooks, Husky |
| Deployment | gh-pages, GitHub Actions |

## Typography

- **Archivo** by The Archivo Project Authors (Omnibus-Type), self-hosted under the SIL Open Font License 1.1.
- **Geist Mono** by The Geist Project Authors, self-hosted under the SIL Open Font License 1.1.
- License texts ship with the fonts in `src/assets/fonts/`.

## Data and interfaces

- **GitHub REST API** provides profile, follower, following and repository data. WhoDisGit is independent and not affiliated with GitHub.
- **GitHub contribution chart** is an optional third-party image from `ghchart.rshah.org`, loaded only after explicit user consent.
- **Lucide** provides action icons. The three relation marks of the conjunction figure are custom project assets.

## Standards and references

- [Conventional Commits](https://www.conventionalcommits.org/) 1.0.0 for commit messages.
- [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html) for release notes and versions.
- [Contributor Covenant](https://www.contributor-covenant.org/) 2.1 for the Code of Conduct.
- WCAG 2.2 AA is the accessibility target, with automated checks by axe-core and Lighthouse. Passing automated checks is not full conformance.
- Release Please by Google automates versioning and changelog generation.

## Design research

The Spectral Atlas design documents in `docs/design/` reference existing products and public design work as research material. Those references are inspiration and critique sources only. WhoDisGit has not received awards or endorsements from them, and no affiliation is implied.

## Related pages

[License](License.md) | [Contributing](Contributing.md) | [Spectral Atlas](Spectral-Atlas.md) | [Changelog](Changelog.md) | [Home](Home.md)
