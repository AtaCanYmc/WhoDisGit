// Measures layout in three engines, at many sizes and in five languages. Build first, then:
//   npx vite preview --port 4180 --strictPort
//   node docs/design/tools/audit-layout.mjs [engine]
// The last pass doubles the text size of the browser (WCAG 1.4.4) at widths from 640 px.
import { chromium, firefox, webkit } from '@playwright/test';
import { OWNER, serveFakeGithub } from './fixture.mjs';

const BASE = 'http://localhost:4180/';
const SIZES = [[320, 568], [360, 740], [375, 667], [390, 844], [430, 932], [568, 320], [667, 375], [734, 343], [844, 390], [932, 430], [768, 1024], [1024, 768], [1100, 800], [1280, 800], [1440, 900], [1920, 1080], [2560, 1440]];
const PAGES = ['', ...['network', 'changes', 'repositories', 'profile'].map((view) => `#/${OWNER}/${view}`)];
const only = process.argv[2];

/** Runs in the page. */
function measure() {
  const problems = [];
  const root = document.documentElement;
  if (root.scrollWidth > root.clientWidth) problems.push(`page is ${root.scrollWidth - root.clientWidth} px too wide`);
  const name = (element) => `${element.tagName.toLowerCase()} "${(element.getAttribute('aria-label') ?? element.textContent ?? '').trim().slice(0, 28)}"`;
  const isShown = (element) => element.checkVisibility() && !element.closest('.sr-only');
  for (const element of document.querySelectorAll('a, button, input, select, summary')) {
    if (!isShown(element)) continue;
    if (element.closest('td') && innerWidth >= 640) continue; // Links in a table for a mouse, on rows of 50 px.
    const box = element.getBoundingClientRect();
    // An invisible edge can make a target larger than it looks.
    const edge = getComputedStyle(element, '::before');
    const extra = edge.position === 'absolute' ? -2 * (parseFloat(edge.left) || 0) : 0;
    const [width, height] = [box.width + extra, box.height];
    const isInText = element.tagName === 'A' && element.closest('p, dd');
    const isInList = element.closest('ul[aria-label] li') || (element.closest('td') && innerWidth < 640);
    const smallest = Math.min(width, height);
    const target = element.type === 'checkbox' || element.type === 'radio' ? (element.closest('label')?.getBoundingClientRect().height ?? smallest) : smallest;
    if (isInList ? target < 39.5 : !isInText && target < 23.5) problems.push(`${name(element)} is ${Math.round(width)} by ${Math.round(height)} px`);
  }
  // Text that leaves its box or the screen.
  for (const element of document.querySelectorAll('h1, h2, h3, p, button, a, label, dt, dd, th, td, span')) {
    if (!isShown(element) || element.childElementCount > 0 || !element.textContent.trim()) continue;
    const style = getComputedStyle(element);
    if (getComputedStyle(element, '::before').position === 'absolute') continue; // Its invisible edge counts as content.
    if (style.display === 'inline' || style.textOverflow === 'ellipsis') continue;
    if (element.scrollWidth > element.clientWidth + 1) problems.push(`${name(element)} is ${element.scrollWidth - element.clientWidth} px too long`);
  }
  return problems;
}

async function audit([type, name, options, sizes = SIZES]) {
  const browser = await type.launch(options);
  const found = new Map();
  let count = 0;
  await Promise.all(
    ['tr', 'en', 'es', 'de', 'fr'].map(async (lang) => {
      const context = await browser.newContext({ reducedMotion: 'reduce', hasTouch: true });
      const page = await context.newPage();
      await serveFakeGithub(page);
      await page.addInitScript((value) => { localStorage.setItem('whodisgit_lang', value); localStorage.setItem('whodisgit_theme', 'dark'); }, lang);
      for (const path of PAGES) {
        await page.goto('about:blank');
        await page.goto(BASE + path);
        await page.locator(path ? 'nav' : 'h1').first().waitFor();
        await page.evaluate(() => document.fonts.ready);
        for (const [width, height] of sizes) {
          await page.setViewportSize({ width, height });
          await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
          count++;
          for (const problem of await page.evaluate(measure)) {
            const key = `${path || 'landing'} | ${problem}`;
            found.set(key, [...(found.get(key) ?? []), `${lang} ${width}x${height}`]);
          }
        }
      }
      await context.close();
    }),
  );
  await browser.close();
  console.log(`\n${name}: ${count} layouts, ${found.size} kinds of problems`);
  for (const [problem, places] of found) console.log(`  ${problem}  (${places.length}: ${places.slice(0, 3).join(', ')})`);
}

const passes = [
  [chromium, 'chromium'],
  [webkit, 'webkit'],
  [firefox, 'firefox'],
  [chromium, 'chromium, 200% text', { args: ['--blink-settings=defaultFontSize=32'] }, SIZES.filter(([width]) => width >= 640)],
];
await Promise.all(passes.filter(([type]) => !only || type.name() === only).map(audit));
