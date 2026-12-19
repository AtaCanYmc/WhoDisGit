// Fails when Lighthouse results of the production build are worse than agreed. Run after `npm run build`.
import { chromium } from '@playwright/test';
import { launch } from 'chrome-launcher';
import lighthouse, { desktopConfig } from 'lighthouse';
import { preview } from 'vite';

/** Reasons: docs/design/PERFORMANCE_BUDGET.md. SEO is 92, because the page's security policy blocks Lighthouse's own request for robots.txt. */
const LIMITS = { performance: 95, accessibility: 100, 'best-practices': 95, seo: 92 };
const MAX_LCP = 2500;
const MAX_CLS = 0.1;

const server = await preview({ preview: { port: 4181, strictPort: true, open: false }, logLevel: 'error' });

async function measure(path, form) {
  const chrome = await launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox'] });
  try {
    const result = await lighthouse(`http://localhost:4181/${path}`, { port: chrome.port, logLevel: 'error', onlyCategories: Object.keys(LIMITS) }, form === 'desktop' ? desktopConfig : undefined);
    const { categories, audits } = result.lhr;
    return {
      ...Object.fromEntries(Object.keys(LIMITS).map((key) => [key, Math.round(categories[key].score * 100)])),
      lcp: Math.round(audits['largest-contentful-paint'].numericValue),
      cls: Number(audits['cumulative-layout-shift'].numericValue.toFixed(3)),
    };
  } finally {
    await chrome.kill();
  }
}

const isGood = (row) => Object.entries(LIMITS).every(([key, limit]) => row[key] >= limit) && row.lcp <= MAX_LCP && row.cls <= MAX_CLS;
const median = (rows) => Object.fromEntries(Object.keys(rows[0]).map((key) => [key, rows.map((row) => row[key]).sort((a, b) => a - b)[1]]));

let failed = false;
// One after another, because parallel runs distort the timings.
for (const [name, path] of [['Start page', ''], ['Demo', '#demo/network']]) {
  for (const form of ['mobile', 'desktop']) {
    let row = await measure(path, form);
    // One slow run on a busy machine is not a regression.
    if (!isGood(row)) row = median([row, await measure(path, form), await measure(path, form)]);
    failed ||= !isGood(row);
    console.log(isGood(row) ? 'ok  ' : 'FAIL', name, form, JSON.stringify(row));
  }
}
await server.close();
process.exit(failed ? 1 : 0);
