import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createDataset } from '../src/domain/dataset';
import { cardContent, type CardPart } from '../src/features/card/cardContent';
import { demoAnalysis } from '../src/features/demo/demoProfile';
import type { Language } from '../src/i18n/translations';
import { CARD_SIZES, drawCard, type CardFormat } from '../src/shared/export/card';
import { translations } from '../src/test/translations';

const t = translations.en;
const formats = Object.keys(CARD_SIZES) as CardFormat[];

async function openDialog(page: Page, theme = 'dark'): Promise<string[]> {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  page.on('console', (message) => expect(message.text()).not.toMatch(/Content Security Policy/i));
  page.on('pageerror', (error) => expect(error).toBeNull());
  await page.addInitScript((value) => {
    localStorage.setItem('whodisgit_lang', 'en');
    localStorage.setItem('whodisgit_theme', value);
  }, theme);
  await page.goto('/#demo/network');
  await page.getByRole('button', { name: t.cardOpen }).press('Enter'); // Safari does not focus a button that is clicked.
  await expect(page.getByRole('img', { name: t.cardPreview })).toBeVisible();
  return requests;
}

async function save(page: Page, button: string): Promise<{ name: string; data: Buffer }> {
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: button }).click();
  const file = await download;
  return { name: file.suggestedFilename(), data: readFileSync(await file.path()) };
}

test('saves a card as PNG and SVG without sending anything', async ({ page }) => {
  const requests = await openDialog(page);
  expect(requests.filter((url) => url.includes('cardFonts'))).toEqual([]); // 85 KB, only for those who save.
  for (const format of formats) {
    await page.getByRole('button', { name: { landscape: t.cardLandscape, square: t.cardSquare, portrait: t.cardPortrait }[format], exact: true }).click();
    const { name, data } = await save(page, t.cardSavePng);
    expect(name).toBe(`whodisgit-card-demo-cartographer-${format}.png`);
    expect(data.subarray(1, 4).toString()).toBe('PNG');
    expect([data.readUInt32BE(16), data.readUInt32BE(20)]).toEqual([CARD_SIZES[format].width * 2, CARD_SIZES[format].height * 2]);
    expect(data.length).toBeGreaterThan(100_000); // An empty picture is much smaller.
  }
  await expect(page.getByText(t.cardSaved)).toBeVisible();
  const svg = (await save(page, t.cardSaveSvg)).data.toString();
  expect(svg).toContain('@font-face');
  expect(svg).toContain('Demo Cartographer');
  expect(svg.replace('http://www.w3.org/2000/svg', '')).not.toMatch(/https?:/);
  expect(requests.filter((url) => !/^(http:\/\/localhost|data:|blob:)/.test(url))).toEqual([]);
});

test('shows only what is chosen, and always whose card it is', async ({ page }) => {
  await openDialog(page);
  const card = page.getByRole('img', { name: t.cardPreview });
  await page.getByRole('checkbox', { name: t.cardStars }).uncheck();
  await page.getByRole('checkbox', { name: t.cardRelations }).uncheck();
  await expect(card).not.toContainText('3,246');
  await expect(card).not.toContainText(t.cardMutual);
  await page.getByRole('checkbox', { name: t.cardName, exact: true }).uncheck();
  await expect(page.getByRole('checkbox', { name: t.cardLogin })).toBeDisabled();
  await expect(card).toContainText('@demo-cartographer');
  await expect(card).toContainText(t.cardFictional);
  await page.getByRole('checkbox', { name: t.cardAvatar }).check();
  await expect(card.locator('image')).toHaveCount(1);
  const svg = (await save(page, t.cardSaveSvg)).data.toString();
  expect(svg).not.toContain('3,246');
});

for (const theme of ['dark', 'light']) {
  test(`can be used with the keyboard, and passes the accessibility check, ${theme}`, async ({ page }) => {
    await openDialog(page, theme);
    await page.getByText(t.cardText).press('Enter');
    await expect(page.getByRole('button', { name: t.cardCopyText })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).include('dialog').analyze();
    expect(violations.map(({ id }) => id)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('button', { name: t.cardOpen })).toBeFocused();
  });
}

test('keeps every text inside of the card and clear of the others', async ({ page }) => {
  test.setTimeout(90_000);
  await openDialog(page);
  await page.evaluate(() => Promise.all([...document.fonts].map((font) => font.load())));
  const items = demoAnalysis.followers.items;
  const incomplete = { followers: createDataset({ items, reachedEnd: false, expectedCount: 123_456, collectedAt: '2026-11-28T12:00:00Z' }), following: createDataset({ items, reachedEnd: false, expectedCount: 98_765, collectedAt: '2026-11-28T12:00:00Z' }), repos: { ...demoAnalysis.repos, status: 'partial' as const } };
  const names = ['Al', 'Demo Cartographer', 'Maximiliane Wintergartenstein-Oberhausen', 'W'.repeat(39), '山田 太郎', null, `${'Very long name '.repeat(12)}`];
  const problems: string[] = [];
  for (const lang of Object.keys(translations) as Language[]) {
    for (const name of names) {
      for (const isWorst of [false, true]) {
        const login = name === null ? 'a-very-long-username-with-39-characters' : 'demo-cartographer';
        const analysis = { ...demoAnalysis, ...(isWorst && incomplete), profile: { ...demoAnalysis.profile, name, login, public_repos: 12_345 } };
        const shown = new Set<CardPart>(['name', 'login', 'relations', 'repos', 'stars', 'since', ...(isWorst ? (['avatar'] as const) : [])]);
        const content = cardContent(analysis, { isDemo: isWorst, shown, avatarImage: null, lang, t: translations[lang] });
        for (const format of formats) {
          const found = await page.evaluate((svg) => {
            const holder = document.createElement('div');
            holder.innerHTML = svg;
            document.querySelector('dialog')!.append(holder);
            const card = holder.querySelector('svg')!;
            const { width, height } = card.viewBox.baseVal;
            const texts = [...card.querySelectorAll('text')].map((text) => ({ text: text.textContent, box: text.getBBox(), size: Number(text.getAttribute('font-size')) }));
            const found: string[] = [];
            texts.forEach(({ text, box, size }, index) => {
              // The box of a line is taller than its letters.
              const part = { left: box.x, right: box.x + box.width, top: box.y + size * 0.3, bottom: box.y + box.height - size * 0.25 };
              if (part.left < 20 || part.right > width - 20 || part.top < 20 || part.bottom > height - 14) found.push(`outside: ${text}`);
              for (const other of texts.slice(index + 1)) {
                const { box: b, size: s } = other;
                if (part.left < b.x + b.width && part.right > b.x && part.top < b.y + b.height - s * 0.25 && part.bottom > b.y + s * 0.3) found.push(`${text} | ${other.text}`);
              }
            });
            holder.remove();
            return found;
          }, drawCard(content, format, 'dark'));
          problems.push(...found.map((problem) => `${lang} ${format} ${isWorst ? 'worst ' : ''}${problem}`));
        }
      }
    }
  }
  expect(problems).toEqual([]);
});

test('keeps the token out of the file, and works when the picture cannot be read', async ({ page }) => {
  const token = 'ghp_0123456789abcdefghijABCDEFGHIJ';
  const user = (id: number) => ({ id, login: `user${id}`, avatar_url: 'https://avatars.githubusercontent.com/u/1', html_url: '' });
  await page.route(/^https:/, (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'api.github.com') return route.abort();
    const list = url.pathname.split('/')[3];
    const json = list === undefined ? { ...user(9), login: 'octo', name: 'Octo Cat', followers: 3, following: 2, public_repos: 0, created_at: '2015-01-01T00:00:00Z' } : list === 'followers' ? [1, 2, 3].map(user) : list === 'following' ? [3, 4].map(user) : [];
    return route.fulfill({ headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-expose-headers': '*', 'x-ratelimit-remaining': '4000', 'x-ratelimit-reset': '4102444800' }, json });
  });
  await page.addInitScript(() => localStorage.setItem('whodisgit_lang', 'en'));
  await page.goto('/');
  await page.getByLabel(/GitHub Username/).fill('octo');
  await page.getByText(t.landingOptions).click();
  await page.getByLabel(/Personal Access Token/).fill(token);
  await page.getByRole('button', { name: t.analyzeBtn }).click();
  await page.getByRole('button', { name: t.cardOpen }).click();
  await page.getByRole('checkbox', { name: t.cardAvatar }).check();
  await expect(page.getByText(t.cardAvatarFailed)).toBeVisible();
  const svg = (await save(page, t.cardSaveSvg)).data.toString();
  expect(svg).toContain('Octo Cat');
  expect(svg).not.toMatch(/ghp_|user\d|<image/);
  expect((await save(page, t.cardSavePng)).data.length).toBeGreaterThan(50_000);
});
