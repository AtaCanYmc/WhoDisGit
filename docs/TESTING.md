[← Back to Documentation Index](README.md) · [Root Repository](../README.md)

# Testing

| Command | Purpose |
| :--- | :--- |
| `npm test` | Unit and integration tests |
| `npx vitest run src/domain` | Tests in one folder |
| `npx vitest run -t "rename"` | Tests whose name matches |
| `npm run test:coverage` | Tests with coverage thresholds |
| `npm run test:e2e` | Browser tests against a fresh production build |
| `npx playwright test -g "focus"` | Browser tests whose name matches |

Browser tests need Chromium once: `npx playwright install chromium`.

## Layout

- Tests sit next to the code as `*.test.ts(x)`. Browser tests are in `e2e/`.
- `src/test/fakeGithub.ts` simulates the API, including `Link` and quota headers. No test contacts GitHub, and an unexpected request fails the test.
- Tests run in Node.js by default. Files that need a DOM start with `// @vitest-environment jsdom`.
- MSW uses the first handler that matches, so put specific handlers before generic ones.

## Coverage

The thresholds are 80% overall and 90% of branches in `src/domain`. They are set in `vite.config.ts`.

## Browser tests

Playwright runs desktop and mobile Chromium. Every test also fails on a page error, a Content Security Policy violation, or a request to an unexpected host. Accessibility is checked with axe against WCAG 2.1 A and AA in both themes. Automated checks find only part of all accessibility problems.
