// Screenshots, axe and overflow checks for the prototypes.
//   node docs/design/tools/capture-prototypes.mjs <output folder> [page name filter]
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from '@playwright/test';

const [out = 'design-captures', filter = ''] = process.argv.slice(2);
const root = new URL('../prototypes/', import.meta.url);
const PAGES = ['a-observatory-editorial', 'b-scientific-instrument', 'c-living-cartography', 'landing', 'dashboard', 'foundations'];
const jobs = PAGES.filter((name) => name.includes(filter)).flatMap((name) => ['dark', 'light'].flatMap((theme) => {
  const widths = name === 'landing' || name === 'dashboard' ? [1440, 390, 320, 768, 1024, 1920] : [1440, 390];
  return widths.map((width) => ({ name, theme, width }));
}));
if (filter === '' || 'landing'.includes(filter)) for (const lang of ['tr', 'de']) jobs.push({ name: 'landing', theme: 'dark', width: 390, lang });

await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const rows = [];
async function run({ name, theme, width, lang }) {
  const context = await browser.newContext({ viewport: { width, height: width < 700 ? 844 : 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  const url = new URL(`${name}.html?theme=${theme}${lang ? `&lang=${lang}` : ''}`, root);
  await page.goto(url.href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const id = `${name}-${width}-${theme}${lang ? `-${lang}` : ''}`;
  await page.screenshot({ path: fileURLToPath(new URL(`${id}.png`, `file://${out.startsWith('/') ? out : `${process.cwd()}/${out}`}/`)), fullPage: true });
  // Text is measured directly, because clipped overflow does not change scrollWidth.
  const overflow = await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let right = document.documentElement.scrollWidth;
    while (walker.nextNode()) {
      if (!walker.currentNode.textContent.trim() || walker.currentNode.parentElement.closest('svg,script')) continue;
      const range = document.createRange();
      range.selectNodeContents(walker.currentNode);
      right = Math.max(right, ...[...range.getClientRects()].map((rect) => Math.floor(rect.right)));
    }
    return right - innerWidth;
  });
  const small = await page.evaluate(() => [...document.querySelectorAll('button,input,select,a')].filter((node) => { const r = node.getBoundingClientRect(); return r.width > 0 && Math.min(r.width, r.height) < 24; }).length);
  const own = [...errors]; // axe itself logs a CORS error on file:// pages.
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  rows.push(`${id}: overflow ${overflow}, targets under 24px ${small}, axe ${violations.length}${violations.map((v) => `\n   ${v.id} x${v.nodes.length} ${v.nodes[0].target} ${v.nodes[0].any[0]?.message ?? ''}`).join('')}${own.length ? `\n   ERRORS ${own.join(' | ')}` : ''}`);
  await context.close();
}
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length > 0) await run(jobs.shift()); }));
await browser.close();
console.log(rows.sort().join('\n'));
