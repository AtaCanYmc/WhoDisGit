import { expect, test, type Page } from '@playwright/test';
import { translations } from '../src/test/translations';

const { en, de, tr } = translations;
const LANGUAGE_FILE = /\/assets\/(en|es|de|fr)-[^/]+\.js$/;

async function open(page: Page, language: string | null): Promise<string[]> {
  const files: string[] = [];
  page.on('request', (request) => {
    const language = LANGUAGE_FILE.exec(request.url())?.[1];
    if (language) files.push(language);
  });
  await page.goto('/');
  if (language) {
    await page.evaluate((value) => localStorage.setItem('whodisgit_lang', value), language);
    files.length = 0;
    await page.reload();
  }
  await page.getByRole('heading', { level: 1 }).waitFor();
  return files;
}
const savedLanguage = (page: Page) => page.evaluate(() => localStorage.getItem('whodisgit_lang'));
const choose = async (page: Page, settings: string, name: string): Promise<void> => {
  await page.getByRole('button', { name: settings }).first().click();
  await page.getByRole('dialog').getByRole('button', { name, exact: true }).click();
};

test('loads only the language that is shown', async ({ page }) => {
  expect(await open(page, null)).toEqual([]);
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');

  const files = await open(page, 'en');
  expect(files).toEqual(['en']);
  await choose(page, en.settingsTitle, 'Deutsch');
  await expect(page.getByRole('heading', { name: de.settingsTitle })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  expect(files).toEqual(['en', 'de']);
  expect(await savedLanguage(page)).toBe('de');
});

test('keeps the current language and says so when another one cannot be loaded', async ({ page }) => {
  await open(page, 'en');
  await page.route(/\/assets\/de-[^/]+\.js$/, (route) => route.abort());
  await choose(page, en.settingsTitle, 'Deutsch');
  await expect(page.getByRole('alert')).toHaveText(en.languageFailed);
  await expect(page.getByRole('heading', { name: en.settingsTitle })).toBeVisible();
  expect(await savedLanguage(page)).toBe('en');

  await page.getByRole('dialog').getByRole('button', { name: 'Türkçe', exact: true }).click();
  await expect(page.getByRole('heading', { name: tr.settingsTitle })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('shows the last language that was chosen when an earlier one loads later', async ({ page }) => {
  await open(page, 'en');
  let release = (): void => undefined;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(/\/assets\/de-[^/]+\.js$/, async (route) => {
    await held;
    await route.continue();
  });
  await choose(page, en.settingsTitle, 'Deutsch');
  await page.getByRole('dialog').getByRole('button', { name: 'Türkçe', exact: true }).click();
  await expect(page.getByRole('heading', { name: tr.settingsTitle })).toBeVisible();
  const loaded = page.waitForResponse(/\/assets\/de-/);
  release();
  await (await loaded).finished();
  await page.waitForTimeout(200); // Nothing may happen now, so there is nothing to wait for.
  await expect(page.getByRole('heading', { name: tr.settingsTitle })).toBeVisible();
  expect(await savedLanguage(page)).toBe('tr');
});

test('starts in Turkish when the saved language cannot be loaded, and keeps the choice', async ({ page }) => {
  await page.route(/\/assets\/en-[^/]+\.js$/, (route) => route.abort());
  await open(page, 'en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
  await expect(page.getByRole('button', { name: tr.settingsTitle }).first()).toBeVisible();
  expect(await savedLanguage(page)).toBe('en');
});

test('loads the texts of results only with a result, and changes both parts of a language together', async ({ page }) => {
  const files: string[] = [];
  page.on('request', (request) => {
    const file = /\/assets\/(workspace-\w+)-[^/]+\.js$/.exec(request.url())?.[1];
    if (file) files.push(file);
  });
  await open(page, 'en');
  expect(files).toEqual([]);
  await page.goto('/#demo/repositories');
  await expect(page.getByRole('combobox', { name: en.sortLabel })).toBeVisible();
  expect(files).toEqual(['workspace-en']);

  await page.route(/\/assets\/workspace-de-[^/]+\.js$/, (route) => route.abort());
  await choose(page, en.settingsTitle, 'Deutsch');
  await expect(page.getByRole('alert')).toHaveText(en.languageFailed);
  await page.getByRole('dialog').getByRole('button', { name: 'Türkçe', exact: true }).click();
  await expect(page.getByRole('heading', { name: tr.settingsTitle })).toBeVisible();
  await expect(page.locator('main').getByLabel(tr.sortLabel)).toBeAttached();
});

test('offers to reload when the texts of a result cannot be loaded', async ({ page }) => {
  await page.route(/\/assets\/workspace-en-[^/]+\.js$/, (route) => route.abort());
  await open(page, 'en');
  await page.goto('/#demo/repositories');
  await expect(page.getByRole('alert')).toContainText(en.loadFailedTitle);
});
