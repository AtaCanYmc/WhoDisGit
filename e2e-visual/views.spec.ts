import { expect, test, type Page } from '@playwright/test';

// Only the demo and the start page: their data never changes and needs no request.
const VIEWS = { start: '', network: '#demo/network', changes: '#demo/changes', repositories: '#demo/repositories', profile: '#demo/profile' };

async function open(page: Page, address: string, theme: string, lang = 'en'): Promise<void> {
  await page.clock.setFixedTime(new Date('2026-01-15T12:00:00Z'));
  await page.addInitScript(([theme, lang]) => {
    localStorage.setItem('whodisgit_theme', theme);
    localStorage.setItem('whodisgit_lang', lang);
    // Browsers decide themselves when to load images further down, so the same page can look different.
    // Watching the page also covers parts that appear late.
    new MutationObserver(() => {
      for (const image of document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')) image.loading = 'eager';
    }).observe(document, { childList: true, subtree: true });
  }, [theme, lang]);
  await page.goto(`/${address}`);
  await page.getByRole('heading', { level: 1 }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('main > .min-h-svh')).toHaveCount(0); // Holds the place of the results, which are in a file of their own.
  await page.waitForFunction(() => [...document.images].every((image) => image.complete));
}

// The footer has the version, which changes with every release.
const compare = async (page: Page, name: string, fullPage = true): Promise<void> => {
  await expect(page).toHaveScreenshot(`${name}.png`, { fullPage, mask: [page.locator('footer')] });
};

for (const [name, address] of Object.entries(VIEWS)) {
  for (const theme of ['dark', 'light']) {
    test(`${name}, ${theme}`, async ({ page }) => {
      await open(page, address, theme);
      await compare(page, `${name}-${theme}`);
    });
  }
}

for (const lang of ['tr', 'es', 'de', 'fr']) {
  test(`start, ${lang}`, async ({ page }) => {
    await open(page, '', 'dark', lang);
    await compare(page, `start-${lang}`, false);
  });
}

test('settings', async ({ page }) => {
  await open(page, '', 'dark');
  await page.getByRole('button', { name: 'Settings' }).first().click();
  // The version changes with every release.
  await page.getByRole('dialog').getByText(/\(v[\d.]+\)/).evaluate((element) => { element.textContent = element.textContent!.replace(/v[\d.]+/, 'v0'); });
  await compare(page, 'settings', false);
});
