# License

WhoDisGit is released under the MIT License, copyright 2026 AtaCanYmc. The full canonical text is [LICENSE](https://github.com/AtaCanYmc/WhoDisGit/blob/main/LICENSE).

## What the MIT License permits

The license allows use, copy, modification, merge, publish, distribution, sublicensing and sale of copies of the software, provided the copyright notice and permission notice are included in all copies or substantial portions of the software. The software is provided "as is", without warranty of any kind, and the authors are not liable for claims or damages arising from use.

This wiki page summarizes the license for orientation. Read the canonical `LICENSE` file for the binding terms.

## Third-party assets and dependencies

WhoDisGit includes third-party open-source dependencies and fonts. Each retains its own license. The build ships their license texts as `licenses.txt`, linked in the footer of the app.

### Fonts

| Font | Copyright | License | License file |
| :--- | :--- | :--- | :--- |
| Archivo | 2020 The Archivo Project Authors (Omnibus-Type) | SIL Open Font License 1.1 | `src/assets/fonts/OFL-Archivo.txt` |
| Geist Mono | 2024 The Geist Project Authors | SIL Open Font License 1.1 | `src/assets/fonts/OFL-Geist-Mono.txt` |

Both font files are self-hosted in `src/assets/fonts/` and subset for the application.

### Packages

Runtime dependencies declared in `package.json`:

- React and React DOM, MIT
- lucide-react, ISC

Development dependencies include TypeScript, Vite, Tailwind CSS, Vitest, Testing Library, MSW, Playwright, axe-core for Playwright, ESLint, Husky, gh-pages, jsdom and related type packages. Their licenses are listed in their respective packages and allow development use.

See `package.json` and the installed package metadata for the exact dependency versions and license declarations.

### Content and standards

- Code of Conduct text is adapted from Contributor Covenant version 2.1. See the [Contributor Covenant](https://www.contributor-covenant.org/) site for its terms.
- GitHub, React, TypeScript, Vite, Tailwind CSS, Playwright, Vitest, MSW and other product names are trademarks of their respective owners. WhoDisGit is independent and not affiliated with GitHub.

## Documentation and design assets

Repository documentation, design guidelines and design evidence are part of the project repository and covered by the project license unless a file states otherwise. The wiki content was written for this project and links to canonical repository documents.

## Related pages

[Contributing](Contributing.md) | [Credits](Credits.md) | [Security](Security.md) | [Home](Home.md)
