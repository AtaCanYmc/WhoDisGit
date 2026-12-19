// Screenshots and checks of the current app. Build first, then:
//   npx vite preview --port 4180 --strictPort
//   node docs/design/tools/capture-app.mjs <output folder> [part of a name]
import { mkdir, writeFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from '@playwright/test';
import { OWNER, serveFakeGithub, user } from './fixture.mjs';

const BASE = 'http://localhost:4180/';
const out = process.argv[2] ?? 'design-captures';
await mkdir(out, { recursive: true });

const SHOTS = [
  ...[1920, 1440, 768, 390].flatMap((width) => ['dark', 'light'].map((theme) => ({ name: `landing-${width}-${theme}`, width, theme }))),
  ...['network', 'changes', 'repositories', 'profile'].flatMap((view) => [1440, 390].flatMap((width) => ['dark', 'light'].map((theme) => ({ name: `${view}-${width}-${theme}`, width, theme, user: OWNER, view, baseline: view === 'changes' })))),
  ...['tr', 'es', 'de', 'fr'].flatMap((lang) => [320, 390, 1100, 1440].map((width) => ({ name: `landing-${width}-dark-${lang}`, width, theme: 'dark', lang }))),
  ...['network', 'changes', 'repositories', 'profile'].map((view) => ({ name: `${view}-320-dark-de`, width: 320, theme: 'dark', lang: 'de', user: OWNER, view, baseline: view === 'changes' })),
  { name: 'landing-320-dark-en', width: 320, theme: 'dark' },
  { name: 'landing-2560-dark', width: 2560, theme: 'dark' },
  ...[1440, 390].map((width) => ({ name: `demo-${width}`, width, theme: 'dark', demo: true })),
  ...[320, 375, 430, 1024, 1280, 1920, 2560].map((width) => ({ name: `repositories-${width}-light-de`, width, theme: 'light', lang: 'de', user: OWNER, view: 'repositories' })),
  ...['tr', 'es', 'fr'].map((lang) => ({ name: `network-390-dark-${lang}`, width: 390, theme: 'dark', lang, user: OWNER })),
  ...['loading', 'partial', 'limited'].flatMap((mode) => [1440, 390].flatMap((width) => ['dark', 'light'].map((theme) => ({ name: `${mode}-${width}-${theme}`, width, theme, user: OWNER, mode })))),
  ...[1440, 390].flatMap((width) => ['dark', 'light'].map((theme) => ({ name: `selected-${width}-${theme}`, width, theme, user: OWNER, locate: true }))),
  { name: 'partial-repositories', width: 1440, theme: 'dark', user: OWNER, mode: 'partial', view: 'repositories' },
  { name: 'not-found', width: 1440, theme: 'dark', user: 'nobody-here' },
  ...['dark', 'light'].map((theme) => ({ name: `broken-390-${theme}`, width: 390, theme, user: OWNER, mode: 'broken' })),
  { name: 'raw', width: 1440, theme: 'dark', user: OWNER, query: '&raw=1' },
  { name: 'first-analysis', width: 1440, theme: 'dark', user: OWNER, view: 'changes' },
  { name: 'options', width: 1440, theme: 'dark', user: OWNER, options: true },
  { name: 'options-390', width: 390, theme: 'dark', user: OWNER, options: true },
  { name: 'empty-search', width: 1440, theme: 'dark', user: OWNER, search: 'zzzz' },
  { name: 'settings-1440', width: 1440, theme: 'dark', settings: true },
  { name: 'settings-390', width: 390, theme: 'light', settings: true },
  { name: 'card-1440-dark', width: 1440, theme: 'dark', user: OWNER, card: true },
  { name: 'card-390-light-de', width: 390, theme: 'light', lang: 'de', user: OWNER, card: true },
];

const browser = await chromium.launch();
const report = [];

async function capture(shot) {
  const { name, width, theme, lang = 'en', mode } = shot;
  if (process.argv[3] && !name.includes(process.argv[3])) return;
  const context = await browser.newContext({ viewport: { width, height: width < 700 ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await serveFakeGithub(page, mode);
  const baseline = shot.baseline
    ? { version: 2, userId: 9999, login: OWNER, savedAt: '2026-11-02T09:00:00.000Z', followers: Array.from({ length: 246 }, (_, i) => user(i + 5)).map(({ id, login }) => ({ id, login })) }
    : null;
  await page.addInitScript(([l, th]) => { localStorage.setItem('whodisgit_lang', l); localStorage.setItem('whodisgit_theme', th); }, [lang, theme]);
  if (baseline) {
    // Let the app write a valid baseline, then change who was in it.
    await page.goto(`${BASE}?username=${OWNER}`);
    await page.locator('h1').waitFor();
    await page.waitForFunction(() => Object.keys(localStorage).some((entry) => entry.includes('snapshot')));
    await page.evaluate(() => {
      const key = Object.keys(localStorage).find((entry) => entry.includes('snapshot'));
      const stored = JSON.parse(localStorage.getItem(key));
      const lists = JSON.stringify(stored);
      localStorage.setItem(key, lists.replace('"id":3,', '"id":8003,').replace('"id":9,', '"id":8009,'));
    });
  }
  await page.goto('about:blank'); // Forces a new page load when only the hash differs.
  await page.goto(`${BASE}${shot.query ? `?username=${shot.user}${shot.query}` : shot.user ? `#/${shot.user}/${shot.view ?? 'network'}` : ''}`);
  if (shot.user && !mode && shot.user === OWNER && !shot.query) await page.locator('nav').waitFor();
  if (shot.options) await page.locator('button[aria-controls=analysis-options]').click();
  if (shot.settings) await page.locator('header button').last().click();
  if (shot.demo) await page.getByRole('button', { name: 'Open the demo profile' }).first().click();
  if (shot.card) { await page.locator('header ~ * button', { hasText: /Create card|Karte erstellen/ }).first().click(); await page.locator('dialog svg[viewBox^="0 0 1200"]').waitFor(); }
  if (shot.locate) await page.getByRole('button', { name: /^Show in figure/ }).nth(3).click();
  if (shot.search) await page.locator('main input[type=search]').fill(shot.search);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: !shot.settings && !shot.card });
  const metrics = await page.evaluate(() => {
    const targets = [...document.querySelectorAll('a[href],button,input,select')].filter((el) => el.offsetParent !== null);
    const sizes = targets.map((el) => el.getBoundingClientRect()).map(({ width: w, height: h }) => Math.min(w, h));
    const fonts = {};
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode.textContent.trim();
      if (text && walker.currentNode.parentElement.offsetParent) { const size = getComputedStyle(walker.currentNode.parentElement).fontSize; fonts[size] = (fonts[size] ?? 0) + 1; }
    }
    return { overflow: document.documentElement.scrollWidth - innerWidth, height: document.documentElement.scrollHeight, nodes: document.querySelectorAll('*').length, targets: targets.length, under24: sizes.filter((s) => s < 24).length, under44: sizes.filter((s) => s < 44).length, fonts };
  });
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  report.push({ name, ...metrics, axe: axe.violations.map(({ id, impact, nodes }) => `${id} (${impact}) x${nodes.length}`) });
  await context.close();
}

// Four pages at a time. Each has its own context, so they do not affect each other.
const queue = [...SHOTS];
await Promise.all(Array.from({ length: 4 }, async () => {
  while (queue.length > 0) await capture(queue.shift());
}));
report.sort((a, b) => SHOTS.findIndex(({ name }) => name === a.name) - SHOTS.findIndex(({ name }) => name === b.name));
await browser.close();
await writeFile(`${out}/report.json`, JSON.stringify(report, null, 2));
for (const row of report) console.log(row.name, `overflow ${row.overflow}`, `height ${row.height}`, `nodes ${row.nodes}`, `targets ${row.targets} <24:${row.under24} <44:${row.under44}`, JSON.stringify(row.fonts), row.axe.join('; '));
