[← Back to Documentation Index](README.md) · [Root Repository](../README.md)

# Testing

| Command | Purpose |
| :--- | :--- |
| `npm test` | Unit and integration tests |
| `npx vitest run src/domain` | Tests in one folder |
| `npx vitest run -t "rename"` | Tests whose name matches |
| `npm run test:coverage` | Tests with coverage thresholds |
| `npm run test:e2e` | Browser tests against a fresh production build |
| `npm run test:visual` | Compares screenshots with the main branch, or with another version: `npm run test:visual -- v1.3.0` |
| `npm run check:size` | Size limits of the build |
| `npm run check:lighthouse` | Lighthouse limits of the build |
| `npx playwright test -g "focus"` | Browser tests whose name matches |

Browser tests need three browsers once: `npx playwright install chromium webkit firefox`. Add `--project=desktop` to run only one of `desktop`, `mobile`, `safari`, `iphone` and `firefox`.

## Layout

- Tests sit next to the code as `*.test.ts(x)`. Browser tests are in `e2e/`.
- `src/test/fakeGithub.ts` simulates the API, including `Link` and quota headers. No test contacts GitHub, and an unexpected request fails the test.
- Tests run in Node.js by default. Files that need a DOM start with `// @vitest-environment jsdom`.
- MSW uses the first handler that matches, so put specific handlers before generic ones.

## Coverage

The thresholds are 80% overall and 90% of branches in `src/domain`. They are set in `vite.config.ts`.

## Browser tests

Playwright runs Chromium and WebKit on desktop and as an emulated phone, and Firefox on desktop. WebKit is the engine of Safari, but not Safari itself. CI runs the three engines in parallel. Tests for touch run only on the emulated phones. Every test also fails on a page error, a Content Security Policy violation, or a request to an unexpected host. Accessibility is checked with axe against WCAG 2.1 A and AA in both themes. Automated checks find only part of all accessibility problems.

Safari does not focus a button that is clicked, and its Tab key skips buttons and links unless Option is held. Tests about focus therefore open things with Enter and use `Alt+Tab` in WebKit.

`node docs/design/tools/audit-layout.mjs` checks 1,550 layouts in the three engines for sideways scrolling, cut-off text and small targets, 275 of them with text at 200%. It needs `npx vite preview --port 4180` and takes a few seconds.
